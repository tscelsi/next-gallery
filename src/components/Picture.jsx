import React from 'react'
import Image from 'next/image';

export const ratioOf = ({ imageProps, imgWidth, imgHeight }) =>
    (imageProps?.width || imgWidth) / (imageProps?.height || imgHeight) || 1;

export default function Picture({ item, ...props }) {
    const { src, blurDataURL } = item.imageProps ?? item;
    return (
        <Image
            layout="fill"
            src={src}
            alt={item.title}
            blurDataURL={blurDataURL}
            placeholder={blurDataURL ? "blur" : "empty"}
            {...props}
        />
    )
}
