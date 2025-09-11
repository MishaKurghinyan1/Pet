"use client";

import { useState, useEffect, FormEvent, useContext } from "react";
import Image from "next/image";
import { CldImage } from "next-cloudinary";
import styles from "./page.module.css";
import { ApiContext } from "./ApiComponent/ApiProvider";

type Product = {
  id: string;
  title: string;
  image: string;
  liked: boolean;
  author: string;
};

type User = {
  user: {
    id: string;
    name: string;
    role: "Admin" | "User";
    email: string;
  };
};

export default function ClientHome({ user }: User) {
  const { apiFetch } = useContext(ApiContext);

  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showLikedOnly, setShowLikedOnly] = useState(false);

  // Fetch products on load
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await apiFetch("http://localhost:8000/api/products");
        setProducts(data);
      } catch (err) {
        console.error("Ошибка загрузки продуктов:", err);
      }
    };

    fetchProducts();
  }, [apiFetch]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    setFile(selectedFile);
    setPreview(selectedFile ? URL.createObjectURL(selectedFile) : null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title || !file) {
      setStatus("Пожалуйста, заполните все поля");
      return;
    }

    setStatus("Загрузка изображения в облако...");
    try {
      const formData = new FormData();
      formData.append("file", file!);
      formData.append("upload_preset", "my_images");

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );

      // Читаем текст ответа сначала
      const text = await cloudRes.text();
      let cloudData;
      try {
        cloudData = text ? JSON.parse(text) : null;
      } catch {
        throw new Error("Невозможно распарсить ответ Cloudinary: " + text);
      }

      if (!cloudRes.ok || !cloudData?.public_id) {
        throw new Error(
          "Ошибка загрузки в облако: " +
            (cloudData?.error?.message || cloudRes.statusText)
        );
      }

      setStatus("Сохраняем продукт...");
      const data = await apiFetch("http://localhost:8000/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          image: cloudData.public_id,
          author: user.name,
        }),
      });

      setProducts((prev) => [...prev, data]);
      setStatus(`Успешно: ${data.title}`);
      setTitle("");
      setFile(null);
      setPreview(null);
      setShowForm(false);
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

      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <button
          onClick={async () => {
            await apiFetch("http://localhost:8001/api/auth/logout", {
              method: "POST",
            });
            window.location.href = "/register";
          }}
        >
          <span style={{ padding: "20px 20px" }}>Выйти</span>
        </button>
      </div>

      {/* Toggle Liked Products */}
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
                  if (showLikedOnly && !p.liked) return false;
                  if (search.startsWith("@A: "))
                    return p.author
                      .toLowerCase()
                      .includes(search.slice(4).toLowerCase());
                  return p.title.toLowerCase().includes(search.toLowerCase());
                })
                .map((p) => (
                  <li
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
                        try {
                          const result = await apiFetch(
                            `http://localhost:8000/api/products/${p.id}/like`,
                            { method: "POST" }
                          );
                          setProducts((currentProducts) =>
                            currentProducts.map((product) =>
                              product.id === p.id
                                ? { ...product, liked: result.liked }
                                : product
                            )
                          );
                        } catch (err) {
                          console.error("Failed to like:", err);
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
