/* Mensagem de sucesso da recarga (CapContractModal.renderSuccess). */
export default function PackSuccess({ name }: { name: string }) {
  return (
    <>
      <strong>{name}</strong> entraram no saldo da empresa e já podem ser usados. A compra aparece na aba Cobrança.
    </>
  );
}
