import { Button, buttonVariants } from "@/components/ui/button";
interface ButtonProps {
  title: string;
  color?: string;
  textColor?: string;
  isLink: boolean;
  isdisable: boolean;
  onClick: () => void;
}
function ButtonComponent({
  title,
  color = "[#B94418]",
  textColor = "white",
  isLink,
  isdisable,
  onClick,
}: ButtonProps) {
  const ButtonStyle = `w-[390px] h-[48px] rounded-full bg-${color} text-${textColor} text-[14.5px] `;
  const LinkStyle = `rounded-full  w-[24px] h-[20px] rounded-[999px] text-${textColor} text-[13.5px]`;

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
