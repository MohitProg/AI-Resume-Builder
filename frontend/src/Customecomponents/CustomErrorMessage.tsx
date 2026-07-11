
interface Error {
    message:string
}
const CustomErrorMessage = ({message}:Error) => {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-500">
      <span>⚠️</span>
      <span>{message}</span>
    </p>
  );
};

export default CustomErrorMessage;
