import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { STATIC_USER } from "../data/mock-bookings";

const SIDEBAR_ITEMS = ["Profil", "Pesanan Saya", "Ulasan Saya", "Pengaturan"];

export function BookingSidebar() {
  const [activeItem, setActiveItem] = useState("Pesanan Saya");
  const initials = STATIC_USER.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="hidden w-64 shrink-0 md:block">
      <Card className="sticky top-20 h-fit">
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage
                src={STATIC_USER.avatarUrl}
                alt={STATIC_USER.name}
                className="grayscale"
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold truncate">{STATIC_USER.name}</p>
              <p className="text-xs truncate text-muted-foreground">{STATIC_USER.email}</p>
            </div>
          </div>

          <Separator />

          <nav className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map((label) => (
              <Button
                key={label}
                variant={activeItem === label ? "default" : "ghost"}
                className="cursor-pointer justify-start"
                onClick={() => setActiveItem(label)}
              >
                {label}
              </Button>
            ))}
          </nav>

          <Separator />

          <Button variant="ghost" className="cursor-pointer justify-start text-muted-foreground">
            Keluar
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
}
