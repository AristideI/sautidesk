import { UserRound, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { API } from "~/api";
import { Button } from "~/components/ui/button";
import { useOrganisation } from "~/contexts/organisationContext";
import { useRoles } from "~/contexts/roleContext";
import { cn } from "~/helper/cn";
import { RoleType } from "~/types/enums";

import type { Department } from "~/types/models/department";

const inputClass =
  "focus:border-primary focus:ring-primary w-full rounded-md border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-1 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500";

const labelClass = "text-xs font-medium text-gray-600 dark:text-gray-400";

function generateInitialPassword(): string {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%";
  const bytes = new Uint8Array(14);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => {
    const i = b % chars.length;
    return chars[i] ?? "";
  }).join("");
}

type AddAgentPanelProps = {
  departments: Department[];
  onClose: () => void;
  onCreated?: () => void;
};

export function AddAgentPanel({
  departments,
  onClose,
  onCreated,
}: AddAgentPanelProps) {
  const formId = useId();
  const {
    organisation,
    isLoading: orgLoading,
    error: orgError,
  } = useOrganisation();
  const { roles, isLoading: rolesLoading } = useRoles();

  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [passwordEditable, setPasswordEditable] = useState(() =>
    generateInitialPassword(),
  );
  const [departmentId, setDepartmentId] = useState("");
  const [roleId, setRoleId] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const orgEntityId = organisation?.id ?? null;

  const agentRole = useMemo(
    () => roles.find((r) => r.type === RoleType.AGENT),
    [roles],
  );

  const roleSelectValue =
    roleId || (agentRole ? String(agentRole.documentId) : "");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleRegeneratePassword = () => {
    setPasswordEditable(generateInitialPassword());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!orgEntityId) {
      setFormError("No organisation is available. Try again in a moment.");
      return;
    }
    if (
      !email.trim() ||
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim()
    ) {
      setFormError("Please fill in email, name, and phone.");
      return;
    }
    const pwd = passwordEditable;
    if (!pwd || pwd.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (!departmentId) {
      setFormError("Select a department.");
      return;
    }
    const resolvedRole = String(roleSelectValue);
    if (!resolvedRole) {
      setFormError("Select a role.");
      return;
    }

    const dep = departments.find((d) => String(d.id) === departmentId);
    if (!dep) {
      setFormError("Select a valid department.");
      return;
    }

    setSaving(true);
    try {
      const username = `${firstName} ${lastName}`.trim();
      await API.usersService.createAgent({
        email: email.trim(),
        username: username || email.trim(),
        phone: phone.trim(),
        password: pwd,
        roleId: resolvedRole,
        organisationId: orgEntityId,
        departmentId: dep.id,
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not create this agent. Try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (typeof document === "undefined") return null;

  const busy = orgLoading || rolesLoading;
  const orgReady = Boolean(orgEntityId) && !orgError;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-stretch justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${formId}-title`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/40 transition-opacity dark:bg-black/60"
        aria-label="Close panel"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-950">
        <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <UserRound
              className="h-5 w-5 text-violet-600 dark:text-violet-400"
              aria-hidden
            />
            <h2
              id={`${formId}-title`}
              className="text-base font-semibold text-gray-900 dark:text-gray-100"
            >
              Add agent
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {orgError ? (
              <p
                className="text-sm text-amber-800 dark:text-amber-200"
                role="alert"
              >
                {orgError.message} — add agent is unavailable until the
                organisation loads.
              </p>
            ) : null}

            {formError ? (
              <p
                className="text-sm text-red-600 dark:text-red-400"
                role="alert"
              >
                {formError}
              </p>
            ) : null}

            <div>
              <label className={labelClass} htmlFor={`${formId}-email`}>
                Email
              </label>
              <input
                id={`${formId}-email`}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(inputClass, "mt-1")}
                disabled={saving}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor={`${formId}-first`}>
                  First name <span className="text-red-500">*</span>
                </label>
                <input
                  id={`${formId}-first`}
                  type="text"
                  required
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={cn(inputClass, "mt-1")}
                  disabled={saving}
                  placeholder="First name"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor={`${formId}-last`}>
                  Last name <span className="text-red-500">*</span>
                </label>
                <input
                  id={`${formId}-last`}
                  type="text"
                  required
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={cn(inputClass, "mt-1")}
                  disabled={saving}
                  placeholder="Last name"
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor={`${formId}-phone`}>
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id={`${formId}-phone`}
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={cn(inputClass, "mt-1")}
                disabled={saving}
              />
            </div>

            <div>
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <label className={labelClass} htmlFor={`${formId}-password`}>
                    Initial password
                  </label>
                  <input
                    id={`${formId}-password`}
                    type="text"
                    autoComplete="new-password"
                    value={passwordEditable}
                    onChange={(e) => setPasswordEditable(e.target.value)}
                    className={cn(inputClass, "mt-1 font-mono text-xs")}
                    disabled={saving}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  className="shrink-0"
                  onClick={handleRegeneratePassword}
                  disabled={saving}
                >
                  Regenerate
                </Button>
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                A random password is generated by default. Share it with the
                agent securely; they can change it after first login.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor={`${formId}-dept`}>
                Department
              </label>
              <select
                id={`${formId}-dept`}
                required
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className={cn(inputClass, "mt-1")}
                disabled={saving || !orgReady || departments.length === 0}
              >
                <option value="">
                  {departments.length === 0
                    ? "No departments in this organisation"
                    : "Select a department"}
                </option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor={`${formId}-role`}>
                Role
              </label>
              <select
                id={`${formId}-role`}
                required
                value={roleSelectValue}
                onChange={(e) => setRoleId(e.target.value)}
                className={cn(inputClass, "mt-1")}
                disabled={saving || rolesLoading}
              >
                {roles.length === 0 ? (
                  <option value="">
                    {rolesLoading ? "Loading roles…" : "No roles"}
                  </option>
                ) : (
                  roles.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.name} ({r.type})
                    </option>
                  ))
                )}
              </select>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Defaults to the &quot;agent&quot; role; you can pick another
                before saving.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-gray-200 bg-violet-50/80 px-4 py-3 dark:border-gray-800 dark:bg-violet-950/30">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || busy || !orgReady}
            >
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
