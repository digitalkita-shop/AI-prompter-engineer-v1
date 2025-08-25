import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
}

const Select: React.FC<SelectProps> = ({ label, id, optional = false, children, ...props }) => {
    const isInvalid = props.required && !props.value;
    return (
        <div className="w-full">
            <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-1">
                {label}
                {optional && <span className="text-gray-400 font-normal"> (Opsional)</span>}
                {props.required && <span className="text-purple-600 font-semibold"> (Wajib)</span>}
            </label>
            <select
                id={id}
                className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition ${isInvalid ? 'border-pink-400' : 'border-gray-300'}`}
                {...props}
            >
                {children}
            </select>
        </div>
    );
};

export default Select;