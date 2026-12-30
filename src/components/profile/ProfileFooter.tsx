export function ProfileFooter({ demo }: { demo: boolean }) {
  return (
    <footer className="px-5 pt-8 pb-6 text-center text-xs leading-5 text-[var(--muted)]">
      <p>CLEAN SPACE · Астана</p>
      <p>Учебный MVP. Заявка не подтверждает бронирование.</p>
      {demo ? <p>Контакты указаны для демонстрации интерфейса.</p> : null}
    </footer>
  );
}
