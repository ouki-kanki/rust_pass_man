import { useState } from 'react';
import { invoke } from "@tauri-apps/api/core";
import { SubmitForm, type PasswordEntryInput} from "./components/Forms/SubmitForm"
import { useToast } from './hooks/useToast';


export function Insert() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PasswordEntryInput | null>(null);
  const [status, setStatus] = useState("");
  const toast = useToast()

  const openCreateForm = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  }

  const openEditForm = (entry: PasswordEntryInput) => {
    setEditingEntry(entry)
  }

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  }

  const handleCreateTestEntry = async (values: PasswordEntryInput) => {
    setIsSubmitting(true);
    console.log('submiting', values)


    try {
      if (values.id) {
        // NOT IMPLEMENTED
        // EDIT
        await invoke("update_password_entry", { entry: values });
      } else {
        // CREATION

        console.log("inside the insert")

        const created = await invoke<PasswordEntryInput>("create_password_entry", { entry: { ...values, id: null }});

        setStatus(`Created entry #${created.id ?? "unknown"}`)
        setIsSubmitting(false);
      }
    } catch (err){
      toast.error(`${String(err)}`)

      setStatus(`Error: ${String(err)}`)
    } finally {
      setIsSubmitting(false)
    }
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
          onSubmit={handleCreateTestEntry}
          onCancel={closeForm}
        />
      )}
        <p>{status}</p>
    </div>
  )

}
