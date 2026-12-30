"use client";

// Guarda todo en la nube (Firebase) para verlo igual en Safari, en el ícono y en otro celular.
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  setDoc,
} from "firebase/firestore";
import { cambiarSesion } from "./sesion";
import { conectarRemoto, todosLosAlmacenes, type ConId } from "./almacen";
// Se importan para que todas las secciones se sincronicen
import "./eventos";
import "./finanzas";

// Esta configuración es pública (identifica la app); los datos los protegen las reglas de Firestore.
const app = initializeApp({
  apiKey: "AIzaSyDbyO9ZZTSPfflpW-iXB5hiEUlgYehGk7M",
  authDomain: "calendario-co-jdr.firebaseapp.com",
  projectId: "calendario-co-jdr",
  storageBucket: "calendario-co-jdr.firebasestorage.app",
  messagingSenderId: "418713981277",
  appId: "1:418713981277:web:76ca493612cf800e2f98b4",
});
const auth = getAuth(app);
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

/** "calendario-co:eventos" → "eventos" */
const coleccion = (clave: string) => clave.split(":").pop()!;
// Firestore no acepta valores undefined
const limpio = (item: ConId) => JSON.parse(JSON.stringify(item));

// ---------- Sesión ----------

let cancelar: (() => void)[] = [];

onAuthStateChanged(auth, (usuario) => {
  cambiarSesion({ listo: true, correo: usuario?.email ?? null });
  sincronizar(usuario);
});

function sincronizar(usuario: User | null) {
  cancelar.forEach((c) => c());
  cancelar = [];
  if (!usuario) {
    conectarRemoto(null);
    return;
  }
  const uid = usuario.uid;
  const ruta = (clave: string) => collection(db, "usuarios", uid, coleccion(clave));
  conectarRemoto({
    guardar: (clave, item) => void setDoc(doc(ruta(clave), item.id), limpio(item)).catch(console.error),
    borrar: (clave, id) => void deleteDoc(doc(ruta(clave), id)).catch(console.error),
  });

  // La primera vez en este dispositivo se suben los datos que ya había en él.
  const marca = `calendario-co:nube:${uid}`;
  const yaUnido = localStorage.getItem(marca) === "1";

  for (const almacen of todosLosAlmacenes()) {
    let primera = true;
    const quitar = onSnapshot(
      ruta(almacen.clave),
      (snap) => {
        if (snap.metadata.fromCache && snap.empty) return; // aún no llega la respuesta de la nube
        const remotos = snap.docs.map((d) => d.data() as ConId);
        if (primera && !yaUnido) {
          const ids = new Set(remotos.map((r) => r.id));
          const soloAqui = almacen.leer().filter((x) => !ids.has(x.id));
          for (const item of soloAqui) void setDoc(doc(ruta(almacen.clave), item.id), limpio(item));
          remotos.push(...soloAqui);
        }
        if (primera && !snap.metadata.fromCache) primera = false;
        almacen.guardarTodo(remotos);
        if (!snap.metadata.fromCache) localStorage.setItem(marca, "1");
      },
      (error) => console.error(error),
    );
    cancelar.push(quitar);
  }
}

// ---------- Acciones ----------

export async function entrar(correo: string, clave: string, crear: boolean) {
  if (crear) await createUserWithEmailAndPassword(auth, correo.trim(), clave);
  else await signInWithEmailAndPassword(auth, correo.trim(), clave);
}

export const salir = () => signOut(auth);

export const recuperarClave = (correo: string) => sendPasswordResetEmail(auth, correo.trim());

export function mensajeError(e: unknown) {
  const codigo = (e as { code?: string })?.code ?? "";
  const mensajes: Record<string, string> = {
    "auth/invalid-credential": "Correo o clave incorrectos.",
    "auth/wrong-password": "Correo o clave incorrectos.",
    "auth/user-not-found": "No hay una cuenta con ese correo.",
    "auth/email-already-in-use": "Ya hay una cuenta con ese correo. Toca «Ya tengo cuenta».",
    "auth/weak-password": "La clave debe tener mínimo 6 caracteres.",
    "auth/invalid-email": "Ese correo no es válido.",
    "auth/missing-email": "Escribe tu correo.",
    "auth/network-request-failed": "Sin internet. Intenta de nuevo.",
    "auth/too-many-requests": "Demasiados intentos. Espera un momento.",
  };
  return mensajes[codigo] ?? "No se pudo. Intenta de nuevo.";
}
