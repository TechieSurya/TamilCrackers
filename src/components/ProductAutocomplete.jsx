import React, { useState, useEffect, useRef } from "react";
import { Search, Plus } from "lucide-react";

export default function ProductAutocomplete({
    products,
    value,
    onSelect,
    placeholder = "Search Product...",
    onCreate,
    className = ""
}) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const wrapperRef = useRef(null);

    // Sync internal search term with selected value (Product ID) ONLY if not currently typing
    useEffect(() => {
        if (!isFocused) {
            if (value) {
                const selected = products.find(p => p.id === value);
                if (selected) {
                    setSearchTerm(selected.brand ? `${selected.title} - ${selected.brand}` : selected.title);
                }
            } else {
                setSearchTerm("");
            }
        }
    }, [value, products, isFocused]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
                setIsFocused(false);
                // Revert search term if closed without selection
                if (value) {
                    const selected = products.find(p => p.id === value);
                    if (selected) {
                        const label = selected.brand ? `${selected.title} - ${selected.brand}` : selected.title;
                        if (searchTerm !== label) setSearchTerm(label);
                    }
                } else {
                    setSearchTerm("");
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef, value, products, searchTerm]);

    const filteredProducts = products.filter(p => {
        const label = p.brand ? `${p.title} - ${p.brand}` : p.title;
        return label.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div ref={wrapperRef} className={`relative w-full ${className}`}>
            <div className="relative">
                <input
                    className="flex h-9 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    placeholder={placeholder}
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => {
                        setIsFocused(true);
                        setIsOpen(true);
                    }}
                    // Delay blur to allow click events on dropdown items
                    onBlur={() => {
                        setTimeout(() => setIsFocused(false), 200);
                    }}
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-xl max-h-60 overflow-y-auto">
                    {filteredProducts.length > 0 ? (
                        <>
                            {filteredProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className={`px-3 py-2 cursor-pointer hover:bg-blue-50 text-sm flex justify-between items-center border-b border-gray-50 last:border-0 ${!product.inStock || (product.stockCount || 0) <= 0 ? 'opacity-75 bg-gray-50' : ''
                                        }`}
                                    onMouseDown={(e) => e.preventDefault()} // Prevent input blur on click
                                    onClick={() => {
                                        onSelect(product.id);
                                        const label = product.brand ? `${product.title} - ${product.brand}` : product.title;
                                        setSearchTerm(label);
                                        setIsOpen(false);
                                        setIsFocused(false);
                                    }}
                                >
                                    <div>
                                        <div className="font-medium text-gray-700">
                                            {product.title}
                                        </div>
                                        <div className="text-xs text-gray-500 flex flex-wrap gap-x-2">
                                            {product.brand && <span className="font-medium text-gray-600">Brand: {product.brand}</span>}
                                        </div>
                                    </div>
                                    <span className={`text-xs font-medium ${(product.stockCount || 0) > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                        {(product.stockCount || 0) > 0 ? `${product.stockCount} in stock` : 'Out of Stock'}
                                    </span>
                                </div>
                            ))}
                            {/* Show Create Option at the bottom if search term exists */}
                            {onCreate && searchTerm && (
                                <div className="p-2 border-t border-gray-100 bg-gray-50 sticky bottom-0">
                                    <button
                                        type="button"
                                        className="w-full flex items-center justify-center gap-2 text-blue-600 font-medium hover:bg-blue-100 p-2 rounded transition-colors"
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => {
                                            onCreate(searchTerm);
                                            setIsOpen(false);
                                        }}
                                    >
                                        <Plus className="h-4 w-4" /> Create "{searchTerm}"
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                            No products found.
                            {onCreate && searchTerm && (
                                <button
                                    type="button"
                                    className="mt-2 w-full flex items-center justify-center gap-2 text-blue-600 font-medium hover:bg-blue-50 p-2 rounded"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        onCreate(searchTerm);
                                        setIsOpen(false);
                                    }}
                                >
                                    <Plus className="h-4 w-4" /> Create "{searchTerm}"
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
