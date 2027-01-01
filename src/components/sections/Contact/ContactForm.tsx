import { useEffect, useId, useState } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { Button, Icon } from '@/components/ui';
import { contactConfig } from '@/config/contact';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/cn';
import {
  hasValidationErrors,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '@/lib/validation';

const initialValues: ContactFormValues = {
  name: '',
  email: '',
  message: '',
};

const fieldBaseClass =
  'w-full rounded-md border border-white/12 bg-white/[0.07] px-4 py-3.5 font-body text-base text-white placeholder:text-white/45 transition-[border-color,background-color,box-shadow,transform] duration-200 hover:border-white/20 focus:border-white/35 focus:bg-white/[0.09] focus:shadow-[0_8px_24px_rgba(0,0,0,.12)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef675b] disabled:opacity-60';

/**
 * Accessible Formspree contact form with client-side validation,
 * honeypot spam protection (_gotcha), and explicit states:
 * idle | submitting | success | field/server error.
 */
export function ContactForm() {
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const honeypotId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const messageErrorId = useId();

  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [honeypotSuccess, setHoneypotSuccess] = useState(false);
  const [state, handleFormSubmit, resetFormspree] = useForm('xvzyywvo');

  const isSubmitting = state.submitting;

  useEffect(() => {
    if (state.succeeded) {
      setValues(initialValues);
      setHoneypot('');
      setErrors({});
    }
  }, [state.succeeded]);

  const updateField = <K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Silently short-circuit automated honeypot submissions
    if (honeypot.trim().length > 0) {
      setHoneypotSuccess(true);
      setValues(initialValues);
      return;
    }

    const validationErrors = validateContactForm(values);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await handleFormSubmit(event);
  };

  const handleResetSuccess = () => {
    resetFormspree();
    setHoneypotSuccess(false);
    setErrors({});
    setValues(initialValues);
    setHoneypot('');
  };

  if (state.succeeded || honeypotSuccess) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col gap-5 rounded-[1.25rem] border border-white/12 bg-[#101010]/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"
          />
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white/55">
            Message Sent
          </span>
        </div>

        <p className="font-body text-2xl font-bold tracking-[-0.025em] text-white">
          {contactConfig.messages.success}
        </p>

        <p className="font-body text-sm text-white/60">
          You can also reach me directly at{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="interactive"
            className="font-semibold text-white underline underline-offset-4 hover:text-[#ef675b]"
          >
            {siteConfig.email}
          </a>
          .
        </p>

        <div className="pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetSuccess}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.25rem] border border-white/12 bg-[#101010]/80 px-5 py-7 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:px-8 sm:py-9 lg:px-10">
      <header className="mb-7 text-center sm:mb-8">
        <h3 className="font-display text-[clamp(2.25rem,6vw,4.25rem)] font-bold uppercase leading-none tracking-[-0.025em] text-white">
          Contact Me
        </h3>
        <p className="mx-auto mt-4 max-w-xl font-body text-sm leading-relaxed text-white/60 sm:text-base">
          Have a project, startup or crazy idea? Let's build it together.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
        aria-busy={isSubmitting}
      >
      {/* Honeypot spam trap — hidden from real users & assistive tech */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={honeypotId}>Leave this field empty</label>
        <input
          id={honeypotId}
          type="text"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {/* Name + Email Row */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={nameId}
            className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
          >
            {contactConfig.fields.name.label}
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            required
            disabled={isSubmitting}
            placeholder={contactConfig.fields.name.placeholder}
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? nameErrorId : undefined}
            className={cn(
              fieldBaseClass,
              errors.name ? 'border-[#A62626]' : 'border-border-hairline',
            )}
          />
          {errors.name ? (
            <p id={nameErrorId} role="alert" className="font-body text-xs font-medium text-[#8E1F1F]">
              {errors.name}
            </p>
          ) : null}
          <ValidationError
            prefix="Name"
            field="name"
            errors={state.errors}
            className="font-body text-xs font-medium text-[#ef8b85]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor={emailId}
            className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
          >
            {contactConfig.fields.email.label}
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isSubmitting}
            placeholder={contactConfig.fields.email.placeholder}
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? emailErrorId : undefined}
            className={cn(
              fieldBaseClass,
              errors.email ? 'border-[#A62626]' : 'border-border-hairline',
            )}
          />
          {errors.email ? (
            <p
              id={emailErrorId}
              role="alert"
              className="font-body text-xs font-medium text-[#8E1F1F]"
            >
              {errors.email}
            </p>
          ) : null}
          <ValidationError
            prefix="Email"
            field="email"
            errors={state.errors}
            className="font-body text-xs font-medium text-[#ef8b85]"
          />
        </div>
      </div>

      {/* Message */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor={messageId}
          className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white/70"
        >
          {contactConfig.fields.message.label}
          <span aria-hidden="true" className="ml-1 text-accent">
            *
          </span>
        </label>
        <textarea
          id={messageId}
          name="message"
          rows={5}
          required
          disabled={isSubmitting}
          placeholder={contactConfig.fields.message.placeholder}
          value={values.message}
          onChange={(event) => updateField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? messageErrorId : undefined}
          className={cn(
            fieldBaseClass,
            'resize-y min-h-[140px]',
            errors.message ? 'border-[#A62626]' : 'border-border-hairline',
          )}
        />
        {errors.message ? (
          <p
            id={messageErrorId}
            role="alert"
            className="font-body text-xs font-medium text-[#8E1F1F]"
          >
            {errors.message}
          </p>
        ) : null}
        <ValidationError
          prefix="Message"
          field="message"
          errors={state.errors}
          className="font-body text-xs font-medium text-[#ef8b85]"
        />
      </div>

      {/* Submission-level server feedback */}
      {state.errors ? (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-[#A62626]/40 bg-[#2A1717] px-4 py-3 font-body text-sm leading-relaxed text-[#ef8b85]"
        >
          {contactConfig.messages.error}{' '}
          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor="interactive"
            className="font-semibold underline underline-offset-4"
          >
            {siteConfig.email}
          </a>
        </div>
      ) : null}

      {/* Submitting Live Status */}
      {isSubmitting ? (
        <p role="status" aria-live="polite" className="sr-only">
          {contactConfig.messages.submittingLabel}
        </p>
      ) : null}

      {/* Actions */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          data-cursor="button"
          className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-md border border-transparent bg-[#b93631] px-6 font-body text-sm font-bold uppercase tracking-[0.12em] text-white transition-[background-color,transform,opacity,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#cf453f] hover:shadow-[0_10px_24px_rgba(179,42,34,.22)] active:translate-y-0 disabled:pointer-events-none disabled:opacity-45"
        >
          <span>
            {isSubmitting
              ? contactConfig.messages.submittingLabel
              : 'Send Message'}
          </span>
          {!isSubmitting ? <Icon name="arrow-right" size={18} className="transition-transform duration-200 group-hover:translate-x-1" /> : null}
        </button>
      </div>
      </form>
    </div>
  );
}
