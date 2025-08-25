import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  optional?: boolean;
  hideLabel?: boolean;
}

const Textarea: React.FC<TextareaProps> = ({ label, id, optional = false, hideLabel = false, ...props }) => {
  const isInvalid = props.required && !props.value;
  return (
    <div className="w-full">
      <label htmlFor={id} className={`block text-sm font-medium text-gray-600 mb-1 ${hideLabel ? 'sr-only' : ''}`}>
        {label}
        {optional && <span className="text-gray-400 font-normal"> (Opsional)</span>}
        {props.required && <span className="text-purple-600 font-semibold"> (Wajib)</span>}
      </label>
      <textarea
        id={id}
        className={`w-full px-4 py-3 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition ${isInvalid ? 'border-pink-400' : 'border-gray-300'}`}
        {...props}
      ></textarea>
    </div>
  );
};

export default Textarea;