export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center w-full py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
    </div>
  );
}