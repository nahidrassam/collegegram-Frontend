import { Bell } from "lucide-react";

export function Navbar() {
    return (
        <nav className="sticky top-0 z-10 flex flex-row justify-between bg-white py-5 px-6 border-b">
            <div className="flex flex-row">
                <img src="/src/assets/logocollegeram.png" className="w-[28px] h-[22px]" alt="" />
                <img src="/src/assets/collegegeram.svg" className="w-[67px] h-[22px]" alt="" />
            </div>
            <div><Bell/></div>
        </nav>
    )
}
