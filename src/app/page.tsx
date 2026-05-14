import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const cookieStore = await cookies();
  const role = cookieStore.get("emp_role")?.value;
  redirect(role ? "/dashboard" : "/login");
}
