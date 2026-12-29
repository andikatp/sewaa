import { Link } from "react-router-dom";

type Props = Readonly<{
  prompt: string;
  linkLabel: string;
  linkTo: string;
}>;

export default function RegisterFooter({ prompt, linkLabel, linkTo }: Props) {
  return (
    <div className="space-y-2">
      <p>
        Sudah punya akun?{" "}
        <Link to="/login" className="font-semibold text-primary">
          Masuk
        </Link>
      </p>
      <p className="text-xs text-muted-foreground">
        {prompt}{" "}
        <Link to={linkTo} className="font-semibold text-primary">
          {linkLabel}
        </Link>
      </p>
    </div>
  );
}
