// Pure functions that apply one change from the admin to the gallery.

export class ChangeError extends Error {}

const text = (value, label, max, required = true) => {
    const clean = typeof value === 'string' ? value.trim() : '';
    if (required && !clean) throw new ChangeError(`Please fill in the ${label}.`);
    if (clean.length > max) throw new ChangeError(`The ${label} is too long.`);
    return clean;
};

const positiveNumber = (value, label) => {
    const number = typeof value === 'string' ? Number(value.replace(/[$,\s]/g, '') || NaN) : value;
    if (!Number.isFinite(number) || number <= 0) throw new ChangeError(`Please enter a number for the ${label}.`);
    return number;
};

const cleanImage = (image, isAllowedSrc) => {
    const ok = image
        && isAllowedSrc(image.src)
        && Number.isInteger(image.width) && image.width > 0
        && Number.isInteger(image.height) && image.height > 0
        && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,4000}$/.test(image.blurDataURL);
    if (!ok) throw new ChangeError('Please choose a picture first.');
    const { src, width, height, blurDataURL } = image;
    return {
        src,
        imgWidth: width,
        imgHeight: height,
        imageProps: { src, width, height, type: 'jpg', blurDataURL },
    };
};

const cleanDetails = (collection, input) => {
    const details = {
        title: text(input.title, collection === 'paintings' ? 'title' : 'name', 150),
        description: text(input.description, 'description', 2000, false),
    };
    if (collection === 'photographs') return details;

    const status = input.status;
    if (!['not-for-sale', 'for-sale', 'sold'].includes(status)) {
        throw new ChangeError('Please say whether the painting is for sale.');
    }
    return {
        ...details,
        date: text(input.date, 'year', 30),
        paint: text(input.paint, 'type of paint', 60),
        material: text(input.material, 'surface', 60),
        width: positiveNumber(input.width, 'width'),
        height: positiveNumber(input.height, 'height'),
        forSale: status !== 'not-for-sale',
        sold: status === 'sold',
        ...(status === 'for-sale' ? { price: positiveNumber(input.price, 'price') } : {}),
    };
};

const find = (items, key) => {
    const index = items.findIndex((item) => item.key === key);
    if (index === -1) throw new ChangeError('That picture is no longer there. Please refresh the page.');
    return index;
};

export function applyChange(gallery, change, { newKey, isAllowedSrc }) {
    const { action, collection, key } = change;
    if (!['paintings', 'photographs'].includes(collection)) throw new ChangeError('Something went wrong. Please refresh the page.');

    const items = [...gallery[collection]];
    const removed = [...gallery.removed[collection]];

    if (action === 'add') {
        items.unshift({ key: newKey, ...cleanImage(change.image, isAllowedSrc), ...cleanDetails(collection, change.details || {}) });
    } else if (action === 'edit') {
        const index = find(items, key);
        const { src, imgWidth, imgHeight, imageProps } = items[index];
        const image = change.image ? cleanImage(change.image, isAllowedSrc) : { src, imgWidth, imgHeight, imageProps };
        items[index] = { key, ...image, ...cleanDetails(collection, change.details || {}) };
    } else if (action === 'move') {
        const from = find(items, key);
        const to = change.to === 'first' ? 0 : change.to === 'earlier' ? from - 1 : from + 1;
        if (to >= 0 && to < items.length) items.splice(to, 0, items.splice(from, 1)[0]);
    } else if (action === 'remove') {
        removed.unshift(items.splice(find(items, key), 1)[0]);
    } else if (action === 'restore') {
        items.unshift(removed.splice(find(removed, key), 1)[0]);
    } else if (action === 'destroy') {
        removed.splice(find(removed, key), 1);
    } else {
        throw new ChangeError('Something went wrong. Please refresh the page.');
    }

    return {
        ...gallery,
        revision: gallery.revision + 1,
        [collection]: items,
        removed: { ...gallery.removed, [collection]: removed },
    };
}
