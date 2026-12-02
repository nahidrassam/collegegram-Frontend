import { Button } from "@/components/ui/button";
interface ButtonProps {
  title: string;
  color?: string;
  textColor?: string;
  isdisable: boolean;
  onClick: () => void;
}
function ButtonComponent({
  title,
  color = "bg-[#B94418]",
  textColor = "text-white",
  isdisable,
  onClick,
}: ButtonProps) {
  const ButtonStyle = `h-[48px] w-full rounded-full ${color} ${textColor} text-[14.5px]`;

  return (
    <div className="flex w-full max-w-[390px] flex-wrap items-center gap-2 rounded-full md:flex-row">
      <Button disabled={isdisable} className={ButtonStyle} onClick={onClick}>
        {title}
      </Button>
    </div>
  );
}
export default ButtonComponent;
