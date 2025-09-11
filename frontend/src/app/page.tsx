"use client";
import { ApiProvider } from "./ApiComponent/ApiProvider";
import ClientHome from "./ClientHome";

export default function HomePage() {
  return (
    <ApiProvider>
      <ClientHome
        user={{ id: "1", name: "Admin", role: "Admin", email: "a@b.com" }}
      />
    </ApiProvider>
  );
}
