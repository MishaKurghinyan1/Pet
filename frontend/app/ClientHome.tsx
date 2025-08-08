"use client";

import { useState, useEffect, FormEvent } from "react";
import Image from "next/image";
import { CldImage } from "next-cloudinary";
import styles from "./page.module.css";

type Product = {
  id: string;
  title: string;
  image: string;
  liked: boolean;
  author: string;
};

type Props = {
  user: {
    id: string;
    name: string;
    role: "Admin" | "User";
    email: string;
  };
};

export default function ClientHome({ user }: Props) {
  const [search, setSearch] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showLikedOnly, setShowLikedOnly] = useState(false);

  useEffect(() => {
    if (!token) return;

    const fetchProducts = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/products?token=${token}`, {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setProducts(data); // data should include liked boolean per product
        } else {
          console.warn("Ошибка загрузки продуктов");
        }
      } catch (err) {
        console.error("Ошибка сети:", err);
      }
    };

    fetchProducts();
  }, [token]);

  useEffect(() => {
    const getAccessToken = async () => {
      try {
        const res = await fetch("http://localhost:8001/api/auth/refresh", {
          method: "POST",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token ?? ""}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setToken(data.accessToken);
        } else {
          console.warn("Не удалось получить access token");
        }
      } catch (err) {
        console.error("Ошибка получения access token", err);
      }
    };

    getAccessToken();
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    setFile(selectedFile);
    if (selectedFile) {
      setPreview(URL.createObjectURL(selectedFile));
    } else {
      setPreview(null);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) {
      setStatus("Нет refresh token, авторизуйтесь");
      return;
    }

    if (!title || !file) {
      setStatus("Пожалуйста, заполните все поля");
      return;
    }

    setStatus("Загрузка изображения в облако...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "my_images");

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!cloudRes.ok) {
        throw new Error("Ошибка загрузки в облако");
      }

      const cloudData = await cloudRes.json();
      const publicId = cloudData.public_id;

      setStatus("Сохраняем продукт...");

      const res = await fetch("http://localhost:8000/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          image: publicId,
          author: user.name,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => [...prev, data]);
        setStatus(`Успешно: ${data.title}`);
        setTitle("");
        setFile(null);
        setPreview(null);
        setShowForm(false);
      } else {
        const errText = await res.text();
        setStatus("Ошибка сохранения продукта: " + errText);
      }
    } catch (error) {
      setStatus(
        "Ошибка: " +
          (error instanceof Error ? error.message : "неизвестная ошибка")
      );
    }
  };

  return (
    <div className={styles.page}>
      <center>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по названию..."
          className={styles.input}
          style={{
            marginBottom: "20px",
            padding: "10px",
            fontSize: "16px",
            width: "100%",
            maxWidth: "400px",
          }}
        />
      </center>
      <div
        style={{
          padding: "20px 20px",
          color: "white",
          border: "none",
          cursor: "pointer",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        <button
          onClick={async () =>
            await fetch("http://localhost:8001/api/auth/logout", {
              method: "POST",
              credentials: "include",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }).then(() => (window.location.href = "/register"))
          }
        >
          <span style={{ padding: "20px 20px" }}>Выйти</span>
        </button>
      </div>

      {/* Кнопка переключения отображения */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <button
          onClick={() => setShowLikedOnly(!showLikedOnly)}
          className={styles.primary}
        >
          {showLikedOnly ? "Показать все" : "Показать лайкнутые"}
        </button>
      </div>

      <main className={styles.main}>
        <h1>Добро пожаловать, {user.name}!</h1>
        <p>Роль: {user.role}</p>

        {user.role === "Admin" && (
          <button
            onClick={() => setShowForm(!showForm)}
            className={styles.primary}
            style={{ marginBottom: "20px" }}
          >
            {showForm ? "Скрыть форму" : "Создать продукт"}
          </button>
        )}

        {showForm && user.role === "Admin" && (
          <form onSubmit={submit} className={styles.form}>
            <div className={styles.field}>
              <label>
                Title
                <br />
                <input
                  className={styles.input}
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Например: Мой заголовок"
                />
              </label>
            </div>
            <div className={styles.field}>
              <label>
                Image
                <br />
                <input
                  className={styles.input}
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  required
                />
              </label>
            </div>
            {preview && (
              <div className={styles.preview}>
                <p>Предпросмотр:</p>
                <Image
                  src={preview}
                  alt="preview"
                  width={120}
                  height={120}
                  style={{ objectFit: "cover", borderRadius: 8 }}
                />
              </div>
            )}
            <button type="submit" className={styles.primary}>
              Отправить
            </button>
            {status && <p>{status}</p>}
          </form>
        )}

        <h2>Продукты:</h2>
        <br />
        <hr />
        <br />
        <div>
          {products.length === 0 ? (
            <p>Пока ничего нет</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {products
                .filter((p) => {
                  if (showLikedOnly && !p.liked) {
                    return false;
                  }
                  if (search.startsWith("@A: ")) {
                    return p.author
                      .toLowerCase()
                      .includes(search.slice(4).toLowerCase());
                  }
                  return p.title.toLowerCase().includes(search.toLowerCase());
                })
                .map((p) => (
                  <li
                    className="relative"
                    key={p.id}
                    style={{
                      display: "flex",
                      position: "relative",
                      alignItems: "center",
                      gap: "1rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {p.image ? (
                      <CldImage
                        src={p.image}
                        width={150}
                        height={100}
                        alt={p.title}
                      />
                    ) : (
                      <Image
                        src="/IMGs/placeholder.png"
                        alt={p.title}
                        width={150}
                        height={100}
                      />
                    )}
                    <h4>Автор: {p.author}</h4>
                    <br />
                    <span style={{ fontWeight: "bold" }}>{p.title}</span>
                    <button
                      onClick={async () => {
                        if (!token) return;
                        const res = await fetch(
                          `http://localhost:8001/api/products/${p.id}/like?token=${token}`,
                          {
                            method: "POST",
                            credentials: "include",
                            headers: {
                              Authorization: `Bearer ${token}`,
                            },
                          }
                        );

                        if (res.ok) {
                          const result = await res.json();
                          setProducts((currentProducts) =>
                            currentProducts.map((product) =>
                              product.id === p.id
                                ? { ...product, liked: result.liked }
                                : product
                            )
                          );
                        } else {
                          console.error("Failed to like:", await res.text());
                        }
                      }}
                      style={{
                        cursor: "pointer",
                        boxShadow: "none",
                        position: "absolute",
                        top: "50%",
                        right: "-5px",
                        background: "white",
                        borderRadius: "15%",
                        padding: "10px",
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      <img
                        alt="like"
                        width={30}
                        height={30}
                        src={p.liked ? "/IMGs/liked.png" : "/IMGs/like.png"}
                      />
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
