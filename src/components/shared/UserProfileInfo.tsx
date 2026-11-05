import { Pencil, Settings2, Share2 } from "lucide-react";

export function UserProfielInfo() {
  return (
    <section className="flex flex-col justify-between bg-white mt-[32px] w-[698px] h-[190px] ">
      <div className="flex flex-row space-x-10 items-center">
        <img
          src="/src/assets/profilepic.jpg"
          alt="profilpic"
          className="w-[80px] h-[80px] rounded-full"
        />
        <div className="space-y-2 w-[219px]">
          <h3 className="text-[13px] text-[#57534E]">@maryam.rz</h3>
          <h1 className="text-[20px] font-bold">مریم رضایی</h1>
          <ul className="flex flex-row justify-between space-x-2 text-[13px] text-[#57534E]">
            <li>۰ پست</li>
            <li>۰ دنبال کننده</li>
            <li>۰ دنبال شده</li>
          </ul>
          <p className="text-[14px] text-[#57534E]">هنوز بیویی ننوشته ای.</p>
        </div>
      </div>
      <div className="flex flex-row space-x-3">
        <div className="flex flex-row justify-center items-center space-x-2 w-[600px] h-[36px] border border-[#E6E2DC] rounded-full">
          <Pencil className="w-[15px]" />
          <button className="text-[13px] font-bold">ویرایش پروفایل</button>
        </div>

        <button className="flex flex-row justify-center items-center w-[40px] h-[40px] bg-[#F8F7F4] rounded-full">
          <Settings2 className="w-[22px]" />
        </button>

        <button className="flex flex-row justify-center items-center w-[40px] h-[40px] bg-[#F8F7F4] rounded-full">
          <Share2 className="w-[22px]" />
        </button>
      </div>
    </section>
  );
}
