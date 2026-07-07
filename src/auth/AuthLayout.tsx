import heroImage from "../assets/Leo-67.jpg";
import { SectionTitle } from "../components/ui/SectionTitle/SectionTitle";

interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  children,
}: Props) {
  return (
    <section className="min-h-screen flex">

      <div className="hidden lg:flex lg:w-1/2 bg-secondary">
          <img
            src={heroImage}
            alt="N Fitwear"
            className="h-full w-full object-cover"
          />
      </div>

      <div className="flex flex-1 justify-center items-center bg-white px-8">
        <div className="w-full max-w-md">
          <SectionTitle title={title} />

          <p className="text-neutral mb-10">
            {subtitle}
          </p>

          {children}
        </div>
      </div>
    </section>
  );
}