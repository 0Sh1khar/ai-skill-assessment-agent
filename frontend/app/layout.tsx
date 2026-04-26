import './globals.css';
import { AssessmentProvider } from '../context/AssessmentContext';

export const metadata = {
  title: 'AI Skill Assessment',
  description: 'AI-Powered Skill Assessment & Personalized Learning Plan',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 flex flex-col">
        <AssessmentProvider>
          <header className="bg-white shadow-sm sticky top-0 z-10">
            <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-800">SkillAgent AI</h1>
            </div>
          </header>
          <main className="flex-grow w-full max-w-5xl mx-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </AssessmentProvider>
      </body>
    </html>
  );
}
