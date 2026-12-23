import { useState } from "react";
import { Outlet } from "react-router";
import Navbar from "./components/Navbar";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-3 sm:pt-8 pb-20 md:pb-12">
        <Outlet context={{ searchQuery, setSearchQuery }} />
      </main>
    </div>
  );
}
