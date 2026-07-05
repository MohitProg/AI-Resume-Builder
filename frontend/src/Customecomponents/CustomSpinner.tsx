import React from "react";

const CustomSpinner = ({size}: {size: string}) => {
  return (
    <div className={`w-${size} h-${size} rounded-full border-[3px] border-amber-500/20 border-t-amber-500 animate-spin`} />
  );
};

export default CustomSpinner;
