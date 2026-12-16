import type { ReactNode } from "react";

type UsuarioLayoutProps = {
  children: ReactNode;
  modal: ReactNode;
};

// Layout estrutural necessário para receber o slot paralelo @modal.
export default function UsuarioLayout({
  children,
  modal,
}: UsuarioLayoutProps) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
