import './App.css'
import { Insert } from './Insert'
import { PasswordTable } from './pages/PasswordTable';
import { usePasswordEntries } from './hooks/usePasswordEntries';

function App() {
  const { entries, loading, error, handleSaveEntry  } = usePasswordEntries();

  return (
    <>
      <section id="center">
        <h1>Pass Man</h1>
        <Insert saveEntry={handleSaveEntry}/>
        <PasswordTable
          entries={entries}
          loading={loading}
          error={error}
          />
      </section>


      <section id="spacer"></section>
    </>
  )
}

export default App
