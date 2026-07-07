import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold">Contact</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">Reach out for fixtures, support, or league administration.</p>
            </div>
            <Card>
                <CardContent className="py-6 text-slate-700 dark:text-slate-300">
                    <p className="text-lg font-semibold">League Administration</p>
                    <p className="mt-2">Email: admin@churchleague.org</p>
                    <p className="mt-1">Phone: +254 700 000 000</p>
                    <p className="mt-1">Address: P.C.E.A Church Center, Nairobi</p>
                </CardContent>
            </Card>
        </div>
    );
}
