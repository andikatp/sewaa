import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

interface PaymentProofUploadAreaProps {
  file: File | null;
  previewUrl: string | null;
  onSelectFile: (file: File) => void;
  onClearFile: () => void;
}

export function PaymentProofUploadArea({
  file,
  previewUrl,
  onSelectFile,
  onClearFile,
}: PaymentProofUploadAreaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onSelectFile(dropped);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) onSelectFile(selected);
          e.target.value = "";
        }}
      />

      {previewUrl ? (
        <div className="flex flex-col gap-2">
          <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
            <img
              src={previewUrl}
              alt="Preview bukti pembayaran"
              className="max-h-56 w-full object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate">{file?.name}</span>
            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                Ganti
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="cursor-pointer"
                onClick={onClearFile}
              >
                <Trash2 />
                Hapus
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/40",
          )}
        >
          <ImagePlus className="size-8 text-muted-foreground" />
          <div>
            <p className="text-sm font-semibold">Klik atau tarik file ke sini</p>
            <p className="text-xs text-muted-foreground">Format JPG/PNG, maksimal 1 MB</p>
          </div>
        </div>
      )}
    </>
  );
}
