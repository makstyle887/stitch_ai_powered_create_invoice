
export function BillFromCard() {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Bill From</span>
                <button type="button" className="text-sm text-primary hover:text-primary-hover font-medium">Edit</button>
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Acme Inc.</h3>
            <div className="text-sm text-slate-500 dark:text-slate-400 space-y-1">
                <p>123 Elm Street</p>
                <p>Cityville, Stateville 98765</p>
                <p>United States</p>
                <p>(555) 123-4567</p>
                <p>acme.inc@example.com</p>
            </div>
        </div>
    );
}
