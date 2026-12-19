import { CATEGORY_ICONS } from '../utils/constants';
import { isImageUrl } from '../utils/format';

// Shows the uploaded invoice image when there is one, otherwise a category icon.
export default function ProductThumb({ product, size = 44 }) {
  const Icon = CATEGORY_ICONS[product.category] || CATEGORY_ICONS.Other;
  return (
    <div className="thumb" style={{ width: size, height: size }}>
      {isImageUrl(product.billUrl) ? (
        <img src={product.billUrl} alt="" loading="lazy" />
      ) : (
        <Icon size={size * 0.5} />
      )}
    </div>
  );
}
