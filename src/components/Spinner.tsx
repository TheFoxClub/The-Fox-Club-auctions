import React from "react";

interface ISpinner {
  size?: string;
}

const Spinner: React.FC<ISpinner> = ({ size = "h-4 w-4" }: ISpinner) => {
  return (
    <div
      className={`ml-2 inline-block ${size} text-white animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]`}
      role="status"
    >
      <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
        Loading...
      </span>
    </div>
  );
};

export default Spinner;