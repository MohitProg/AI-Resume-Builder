import React from "react";

const CustomSpinner = ({size}: {size: string}) => {
  return (
  <div
  style={{ width: `${size}px`, height: `${size}px` }}
  className="rounded-full border-[3px] border-amber-500/20 border-t-amber-500 animate-spin"
/>
  );
};

export default CustomSpinner;
