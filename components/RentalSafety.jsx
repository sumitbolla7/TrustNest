import Link from 'next/link';

export default function RentalSafety() {
  return (
    <section id="rental-safety" className='rounded-2xl border border-brand-100 bg-brand-50 p-6 text-brand-800'>
      <h2 className='text-2xl font-bold'>Rent safely</h2>
      <ul className='my-4 list-disc space-y-2 pl-5'>
        <li>View the property and check who is authorised to let it before sending a deposit.</li>
        <li>Pause if someone pressures you to pay or asks you to move off-platform.</li>
        <li>Keep messages and payment records. Contact your bank promptly if you sent money to a suspected scammer.</li>
      </ul>
      <Link href='/trust-safety' className='font-semibold underline'>Open the rental scam checker</Link>
    </section>
  );
}
