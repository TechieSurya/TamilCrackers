import React, { useState, useEffect, useRef } from "react";
import { Search, Plus } from "lucide-react";

export default function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder = "Select...",
    onCreate,
    createLabel = "Create New"
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const wrapperRef = useRef(null);

    // Defensive check
    const safeOptions = Array.isArray(options) ? options : [];

    // Find selected label
    const selectedOption = safeOptions.find(opt => opt.value === value);
    const displayValue = selectedOption ? selectedOption.label : "";

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
                if (!isOpen) {
                    setSearchTerm("");
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef, isOpen]);

    useEffect(() => {
        if (!isOpen) {
            setSearchTerm("");
        }
    }, [isOpen]);


    const filteredOptions = safeOptions.filter(opt =>
        opt?.label && typeof opt.label === 'string' && opt.label.toLowerCase().includes((searchTerm || "").toLowerCase())
    );

    return (
        <div className="relative" ref={wrapperRef}>
            <div
                className="flex h-9 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm cursor-pointer focus-within:ring-2 focus-within:ring-blue-500"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className={!displayValue ? "text-gray-400" : "text-gray-900"}>
                    {displayValue || placeholder}
                </span>
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="m1 1 4 4 4-4" /></svg>
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 flex flex-col">
                    <div className="p-2 border-b sticky top-0 bg-white z-10">
                        <div className="relative">
                            <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-gray-400" />
                            <input
                                type="text"
                                className="w-full pl-7 pr-2 py-1 text-sm border rounded-sm focus:outline-none focus:border-blue-500"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map(opt => (
                                <div
                                    key={opt.value}
                                    className={`px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm ${opt.value === value ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700"}`}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }}
                                >
                                    {opt.label}
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-2 text-sm text-gray-500 text-center">No results found</div>
                        )}
                    </div>

                    {onCreate && (
                        <div
                            className="p-2 border-t bg-gray-50 cursor-pointer hover:bg-gray-100 text-blue-600 text-sm font-medium flex items-center justify-center gap-2"
                            onClick={() => {
                                onCreate(searchTerm);
                                setIsOpen(false);
                            }}
                        >
                            <Plus className="h-4 w-4" /> {createLabel}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
