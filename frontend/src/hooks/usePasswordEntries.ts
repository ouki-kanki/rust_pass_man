// src/hooks/usePasswordEntries.ts
import { useCallback, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useToast } from './useToast';

export interface PasswordEntry {
  id: number | null;
  appName: string;
  username: string | null;
  email: string | null;
  password: string;
}

export type HandleSaveEntry = (values: PasswordEntryInput) => Promise<void>;

import { type PasswordEntryInput } from '../components/Forms/SubmitForm';

export function usePasswordEntries() {
  const [entries, setEntries] = useState<PasswordEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);


  const toast = useToast();

  const refreshEntries = useCallback(async () => {
    try {
      setLoading(true);
      const data = await invoke<PasswordEntry[]>('get_all_password_entries');
      setEntries(data);
      setError(null);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveEntry = useCallback(
    async (values: PasswordEntryInput) => {
      setIsSubmitting(true);
      console.log('submitting', values);

      try {
        if (values.id) {
          // EDIT
          await invoke('update_password_entry', { entry: values });
          // setStatus(`Updated entry #${values.id}`);
        } else {
          // CREATION
          const created = await invoke<PasswordEntryInput>(
            'create_password_entry',
            { entry: { ...values, id: null } }
          );
          toast.success(`entry ${values.appName} created`)
          // setStatus(`Created entry #${created.id ?? 'unknown'}`);
        }

        // Reload table after create or edit
        await refreshEntries();
      } catch (err) {
        const message = String(err);
        toast.error(message);
        // setStatus(`Error: ${message}`);
      } finally {
        setIsSubmitting(false);
      }
    },
    [refreshEntries]
  );

  useEffect(() => {
    refreshEntries();
  }, [refreshEntries]);

  return {
    entries,
    loading,
    error,
    refreshEntries,
    handleSaveEntry,
  };
}
