import { Button } from "@/components/ui/button";

const MAX_GUESTS = 10;

type Props = { value: number; onChange: (n: number) => void };

function GuestStepper({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="rounded-full"
        aria-label="Kurangi tamu"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}>
        −
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="rounded-full"
        aria-label="Tambah tamu"
        disabled={value >= MAX_GUESTS}
        onClick={() => onChange(value + 1)}>
        +
      </Button>
    </div>
  );
}

export default GuestStepper;