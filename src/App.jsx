import { useState } from 'react'
import ResumeForm from './components/ResumeForm'

function App() {
  return (
    <div className="container">
      <header>
        <h1>Resume Builder Implementation</h1>
        <p>
          Customize your resume for any job description using AI.
          Enter the details below to trigger the workflow.
        </p>
      </header>

      <main>
        <ResumeForm />
      </main>
    </div>
  )
}

export default App
