import { Button, buttonVariants } from "@/components/ui/button";
interface ButtonProps {
  title: string;
  isLink: boolean;
  isdisable: boolean;
  onClick: () => void;
}
function ButtonComponent({ title, isLink, isdisable, onClick }: ButtonProps) {
  const ButtonStyle =
    "rounded-full  w-[390px] h-[48px] bg-[#B94418] rounded-[999px] text-white text-[14.5px]";
  const LinkStyle =
    "rounded-full  w-[24px] h-[20px] rounded-[999px] text-[#B94418] text-[13.5px]";

  const Style = !isLink ? ButtonStyle : LinkStyle;

  return (
    <div className=" rounded-full flex flex-wrap items-center gap-2 md:flex-row">
      <Button
        disabled={isdisable}
        className={Style}
        variant={!isLink ? "outline" : "link"}
        onClick={onClick}
      >
        {title}
      </Button>
    </div>
  );
}
export default ButtonComponent;
