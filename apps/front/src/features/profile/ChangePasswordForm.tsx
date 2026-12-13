import { useState, type SubmitEvent } from 'react';
import { z } from 'zod/mini';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { FormAlert } from '@/components/ui/form-alert';
import { ResultMessage } from '@/components/ui/result-message';
import { PasswordInput } from '@/components/ui/password-input';
import {
  NEW_PASSWORD_HINT,
  newPassword,
  PASSWORDS_DIFFER,
} from '@/features/auth/password-rules';
import { getErrorMessage } from '@/lib/api';
import { focusFirstError, validateForm, type FieldErrors } from '@/lib/form';
import { useChangePassword } from './useChangePassword';

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .check(z.minLength(1, 'Saisissez votre mot de passe actuel.')),
    newPassword,
    confirmPassword: z.string(),
  })
  .check(
    z.refine((data) => data.confirmPassword === data.newPassword, {
      message: PASSWORDS_DIFFER,
      path: ['confirmPassword'],
    }),
  );

export function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const [errors, setErrors] = useState<FieldErrors>({});

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = validateForm(changePasswordSchema, form);

    if (!result.success) {
      setErrors(result.errors);
      focusFirstError(form, result.errors);
      return;
    }

    setErrors({});
    const { currentPassword, newPassword } = result.data;
    changePassword.mutate(
      { currentPassword, newPassword },
      { onSuccess: () => form.reset() },
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {changePassword.isError && (
        <FormAlert>{getErrorMessage(changePassword.error)}</FormAlert>
      )}
      <ResultMessage
        result={
          changePassword.isSuccess
            ? { message: 'Votre mot de passe a été modifié.', isError: false }
            : undefined
        }
      />

      <fieldset disabled={changePassword.isPending} className="space-y-5">
        <Field label="Mot de passe actuel" error={errors.currentPassword}>
          {(control) => (
            <PasswordInput
              {...control}
              name="currentPassword"
              autoComplete="current-password"
            />
          )}
        </Field>
        <Field
          label="Nouveau mot de passe"
          hint={NEW_PASSWORD_HINT}
          error={errors.newPassword}
        >
          {(control) => (
            <PasswordInput
              {...control}
              name="newPassword"
              autoComplete="new-password"
            />
          )}
        </Field>
        <Field
          label="Confirmer le nouveau mot de passe"
          error={errors.confirmPassword}
        >
          {(control) => (
            <PasswordInput
              {...control}
              name="confirmPassword"
              autoComplete="new-password"
            />
          )}
        </Field>
      </fieldset>

      <Button type="submit" pending={changePassword.isPending}>
        {changePassword.isPending
          ? 'Enregistrement…'
          : 'Changer le mot de passe'}
      </Button>
    </form>
  );
}
