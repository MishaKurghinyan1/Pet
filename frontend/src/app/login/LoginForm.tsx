"use client";

import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../page.module.css";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setStatus("Пожалуйста, заполните все поля");
      return;
    }
    setStatus("Отправка...");

    try {
      const res = await fetch("http://localhost:8001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("refreshToken", data.refreshToken);
        router.push("/");
      } else {
        setStatus(data.message || res.statusText || "Ошибка входа");
      }
    } catch (error) {
      console.error("Ошибка при запросе:", error);
      setStatus("Сетевая ошибка");
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>Вход в аккаунт</h1>
        <form onSubmit={submit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>
              Email
              <br />
              <input
                type="email"
                name="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="example@mail.com"
              />
            </label>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>
              Пароль
              <br />
              <input
                type="password"
                name="password"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="password"
              />
            </label>
          </div>
          <button type="submit" className={styles.primary}>
            Войти
          </button>
          {status && <p style={{ marginTop: 10 }}>{status}</p>}
        </form>

        <p style={{ marginTop: 20 }}>
          Нет аккаунта?{" "}
          <Link href="/register" style={{ color: "#0070f3" }}>
            Зарегистрируйтесь
          </Link>
        </p>
      </main>
    </div>
  );
}
