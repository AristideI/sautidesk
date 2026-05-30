import { AlertCircle, Loader2, UserRound } from "lucide-react";
import { useMemo, useState } from "react";

export function meta() {
  return [{ title: "Sautidesk | Contacts" }];
}

import { AddContactPanel } from "~/components/contacts/AddContactPanel";
import { TeamsToolbar } from "~/components/teams/TeamsToolbar";
import {
  TeamTableBodyCell,
  TeamTableHeaderCell,
} from "~/components/teams/teamTableShared";
import { Button } from "~/components/ui/button";
import { useOrganisation } from "~/contexts/organisationContext";
import { useContacts } from "~/hooks/useContacts";

import type { Contact } from "~/types/contact";

type ContactSortField = "name" | "email" | "phone";

const SORT_OPTIONS = [
  { value: "name", label: "Contact Name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
];

function filterContacts(contacts: Contact[], query: string): Contact[] {
  if (!query.trim()) return contacts;
  const q = query.toLowerCase();
  return contacts.filter(
    (c) =>
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q),
  );
}

function sortContacts(
  contacts: Contact[],
  field: ContactSortField,
  asc: boolean,
): Contact[] {
  return [...contacts].sort((a, b) => {
    let av = "";
    let bv = "";
    if (field === "name") {
      av = `${a.firstName} ${a.lastName}`;
      bv = `${b.firstName} ${b.lastName}`;
    } else if (field === "email") {
      av = a.email;
      bv = b.email;
    } else {
      av = a.phone;
      bv = b.phone;
    }
    const cmp = av.localeCompare(bv);
    return asc ? cmp : -cmp;
  });
}

function EmptyCell() {
  return <span className="text-gray-400 dark:text-gray-500">{"\u2014"}</span>;
}

function ContactsTable({
  contacts,
  loading,
  error,
  onRetry,
}: {
  contacts: Contact[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500 dark:text-gray-400">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        Loading…
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
      >
        <div className="flex items-start gap-2 text-left">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
        No contacts found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-950">
      <table className="min-w-full border-collapse text-left">
        <thead>
          <tr>
            <TeamTableHeaderCell>Contact Name</TeamTableHeaderCell>
            <TeamTableHeaderCell>Email</TeamTableHeaderCell>
            <TeamTableHeaderCell>Phone</TeamTableHeaderCell>
            <TeamTableHeaderCell>Organisation</TeamTableHeaderCell>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-800 dark:bg-gray-950">
          {contacts.map((contact) => (
            <tr
              key={contact.id}
              className="transition-colors hover:bg-gray-50/80 dark:hover:bg-gray-900/50"
            >
              <TeamTableBodyCell>
                <div className="flex min-w-48 items-center gap-2">
                  <UserRound
                    aria-hidden="true"
                    className="size-4 shrink-0 text-violet-500 opacity-90"
                  />
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {contact.firstName} {contact.lastName}
                  </span>
                </div>
              </TeamTableBodyCell>
              <TeamTableBodyCell>
                {contact.email ? (
                  <span className="text-gray-700 dark:text-gray-300">
                    {contact.email}
                  </span>
                ) : (
                  <EmptyCell />
                )}
              </TeamTableBodyCell>
              <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                {contact.phone ? contact.phone : <EmptyCell />}
              </TeamTableBodyCell>
              <TeamTableBodyCell className="text-gray-700 dark:text-gray-300">
                {contact.organisation ? (
                  contact.organisation.name
                ) : (
                  <EmptyCell />
                )}
              </TeamTableBodyCell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AllContacts() {
  const { organisation, isLoading: orgLoading } = useOrganisation();
  const orgDocumentId = organisation?.documentId ?? null;
  const { contacts, loading, error, refetch } = useContacts(orgDocumentId);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<ContactSortField>("name");
  const [sortAscending, setSortAscending] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [addPanelKey, setAddPanelKey] = useState(0);

  const displayContacts = useMemo(() => {
    const filtered = filterContacts(contacts, searchQuery);
    return sortContacts(filtered, sortBy, sortAscending);
  }, [contacts, searchQuery, sortBy, sortAscending]);

  const total = displayContacts.length;
  const canAdd = !orgLoading && organisation != null;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TeamsToolbar
        searchPlaceholder="Search Contact Name or Email or Phone"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortOptions={SORT_OPTIONS}
        sortBy={sortBy}
        onSortByChange={(v) => setSortBy(v as ContactSortField)}
        sortAscending={sortAscending}
        onSortDirectionToggle={() => setSortAscending((a) => !a)}
        addLabel="Add"
        onAdd={
          canAdd
            ? () => {
                setAddPanelKey((k) => k + 1);
                setAddOpen(true);
              }
            : undefined
        }
        addDisabled={!canAdd}
        rangeStart={total === 0 ? 0 : 1}
        rangeEnd={total}
        totalCount={total}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-4">
        <ContactsTable
          contacts={displayContacts}
          loading={orgLoading || loading}
          error={error}
          onRetry={refetch}
        />
      </div>
      {addOpen ? (
        <AddContactPanel
          key={addPanelKey}
          onClose={() => setAddOpen(false)}
          onCreated={() => void refetch()}
        />
      ) : null}
    </div>
  );
}
