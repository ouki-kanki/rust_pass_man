import { useState } from 'react';
import { SubmitForm, type PasswordEntryInput} from "./components/Forms/SubmitForm"
import { type HandleSaveEntry } from './hooks/usePasswordEntries';


export interface InsertTypes {
  saveEntry: HandleSaveEntry,
}


export function Insert({ saveEntry}: InsertTypes) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PasswordEntryInput | null>(null);

  const openCreateForm = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  }

  // const openEditForm = (entry: PasswordEntryInput) => {
  //   setEditingEntry(entry)
  // }

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  }

  return (
    <div>
      {!isFormOpen && (
        <button onClick={openCreateForm}>{status === "loading" ? "Loading" : "Create Test Entry"}</button>
      )}

      {isFormOpen && (
        <SubmitForm
          key={editingEntry ? `edit-${editingEntry.id}` : "create"}
          initialValues={editingEntry}
          isSubmitting={isSubmitting}
          onSubmit={saveEntry}
          onCancel={closeForm}
        />
      )}
        <p>{status}</p>
    </div>
  )

}
