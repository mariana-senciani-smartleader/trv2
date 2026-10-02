/* Mensagem de sucesso da recarga (CapContractModal.renderSuccess). */
export default function PackSuccess({ name }: { name: string }) {
  return (
    <>
      <strong>{name}</strong> entraram na reserva da empresa e já podem ser usados por quem esgotar a cota do mês. A compra aparece na aba Cobrança.
    </>
  );
}
