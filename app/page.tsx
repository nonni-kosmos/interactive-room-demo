// app/page.tsx
import Image from "next/image";
import { Room } from "./components/room";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <Room />
    </main>
  );
}
