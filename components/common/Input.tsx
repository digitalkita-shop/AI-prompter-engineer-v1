import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  optional?: boolean;
}

const Input: React.FC<InputProps> = ({ label, id, optional = false, ...props }) => {
    const isInvalid = props.required && !props.value;
    return (
      <div className="w-full">
        <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-1">
          {label}
          {optional && <span className="text-gray-400 font-normal"> (Opsional)</span>}
          {props.required && <span className="text-purple-600 font-semibold"> (Wajib)</span>}
        </label>
        <input
          id={id}
          type="text"
          className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition ${isInvalid ? 'border-pink-400' : 'border-gray-300'}`}
          {...props}
        />
      </div>
    );
};

export default Input;