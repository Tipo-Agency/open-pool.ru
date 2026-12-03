"use client";

import { KeyboardEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { LeadForm } from "./lead-form";
import { BrandLogo } from "./brand-logo";
import { trackSiteEvent } from "./analytics-client";

export function BookingModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const [goal, setGoal] = useState("подбор абонемента");
  const [formName, setFormName] = useState("Подбор абонемента");
  const [submitLabel, setSubmitLabel] = useState("Отправить заявку");
  const [hideGoal, setHideGoal] = useState(false);

  useEffect(() => {
    const openDialog = (event: globalThis.MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-booking]");
      if (!target) return;
      event.preventDefault();
      lastTrigger.current = target;
      setGoal(target.dataset.goal || "подбор абонемента");
      setFormName(target.dataset.formName || target.dataset.goal || "Подбор абонемента");
      setSubmitLabel(target.dataset.submitLabel || "Отправить заявку");
      setHideGoal(Boolean(target.dataset.goal));
      dialogRef.current?.showModal();
      requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus());
    };
    document.addEventListener("click", openDialog);
    return () => document.removeEventListener("click", openDialog);
  }, []);

  // Всплывающая заявка (общий модуль public/lead-nudge.js): через 25 с на сайте или при уходе
  // открывает это же окно. В заявке форма «Всплывающее окно», цель popup_open.
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "/lead-nudge.js?v=1";
    script.async = true;
    script.onload = () => window.LeadNudge?.init({
      open: () => {
        lastTrigger.current = null;
        setGoal("подбор абонемента");
        setFormName("Всплывающее окно");
        setSubmitLabel("Отправить заявку");
        setHideGoal(false);
        dialogRef.current?.showModal();
      },
      goal: (name) => trackSiteEvent(name, { form_name: "Всплывающее окно", page_path: window.location.pathname }),
      busy: () => Boolean(document.querySelector(".cookie-notice")),
      skip: /politika|oferta|pravila|soglas|spasibo|thank|404/i,
    });
    document.head.append(script);
    return () => script.remove();
  }, []);

  function close(event?: MouseEvent<HTMLButtonElement>) {
    event?.preventDefault();
    dialogRef.current?.close();
    lastTrigger.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      dialogRef.current?.close();
    }
  }

  return (
    <dialog className="booking-dialog" id="booking" ref={dialogRef} aria-labelledby="booking-title" onKeyDown={handleKeyDown} onClose={() => lastTrigger.current?.focus()}>
      <div className="booking-dialog-layout">
        <div className="booking-dialog-copy">
          <BrandLogo className="brand-logo-light booking-brand-logo" />
          <span className="section-kicker">Запись и подбор</span>
          <h2 id="booking-title">{hideGoal ? "Узнать условия и записаться" : "Найдём ваш формат плавания"}</h2>
          <p>{hideGoal ? goal : "Оставьте имя, телефон и цель. Администратор уточнит время и стоимость и свяжется с вами."}</p>
          <ul><li>30 посещений с баней за 14 970 ₽</li><li>Абонементы для регулярных визитов</li><li>Детские и взрослые группы</li></ul>
          <a href="tel:+74212464916">Или позвоните: +7 4212 46-49-16</a>
        </div>
        <LeadForm key={`${formName}-${goal}`} formName={formName} defaultGoal={goal} submitLabel={submitLabel} />
      </div>
      <button className="dialog-close" type="button" aria-label="Закрыть форму" onClick={close}>×</button>
    </dialog>
  );
}
