import ClientHome from "./ClientHome";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function HomePage() {
   const cookieStore = await cookies();

  const token = cookieStore.get("refreshToken")?.value;

  if (!token) {
    redirect("/login");
  }

  const user = await fetch("http://localhost:8001/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).then((res) => res.ok ? res.json() : null);

  if (!user) {
    redirect("/register");
  }

  return <ClientHome user={user} />;
}
