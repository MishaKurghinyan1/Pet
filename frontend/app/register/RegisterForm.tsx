"use client";

import { useState, FormEvent } from "react";
import styles from "../page.module.css";
import Link from "next/link";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"User" | "Admin">("User");
  const [status, setStatus] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !role) {
      setStatus("Пожалуйста, заполните все поля");
      return;
    }

    setStatus("Отправка...");

    try {
      const res = await fetch("http://localhost:8001/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ name, email, password, role }),
      });

      if (res.ok) {
        setStatus("Регистрация прошла успешно! Можете войти.");
        setName("");
        setEmail("");
        setPassword("");
        setRole("User");
      } else {
        const errorText = await res.text();
        setStatus("Ошибка: " + errorText);
      }
    } catch (error) {
      setStatus("Сетевая ошибка");
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.title}>Регистрация</h1>
        <form onSubmit={submit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>
              Имя
              <br />
              <input
                type="text"
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ваше имя"
                required
              />
            </label>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>
              Email
              <br />
              <input
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.com"
                required
              />
            </label>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>
              Пароль
              <br />
              <input
                type="password"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Роль:</label>
            <div>
              <label>
                <div className={styles.field}>
                  <div>
                    <label>
                      <input
                        type="radio"
                        name="role"
                        value="User"
                        checked={role === "User"}
                        onChange={() => setRole("User")}
                      />
                      User
                    </label>
                    <label style={{ marginLeft: "1rem" }}>
                      <input
                        type="radio"
                        name="role"
                        value="Admin"
                        checked={role === "Admin"}
                        onChange={() => setRole("Admin")}
                      />
                      Admin
                    </label>
                  </div>
                </div>
              </label>
            </div>
          </div>
          <button type="submit" className={styles.primary}>
            Зарегистрироваться
          </button>
        </form>
        {status && <p className={styles.status}>{status}</p>}
        <p style={{ marginTop: 20 }}>
          Уже зарегистрированы?{" "}
          <Link href="/login" style={{ color: "#0070f3" }}>
            Войти
          </Link>
        </p>
      </main>
    </div>
  );
}
