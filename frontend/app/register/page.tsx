import { cookies } from "next/headers";
import RegisterForm from "./RegisterForm";
import { redirect } from "next/navigation";


export default async function RegisterPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("refreshToken")?.value;

  if (token) {
    redirect("/"); 
  }

  return <RegisterForm />;
}
