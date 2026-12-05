import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ArrowUpRight, Check, Minus, Plus, ShoppingCart, Trash, WhatsappLogo, X } from '@phosphor-icons/react';
import ReceiptPrinter, { type ReceiptLine } from './receipt-printer';

type MenuItem = { id: string; name: string; category: string; price: number; image: string };

const items: MenuItem[] = [
	{ id: 'cantarito-mezcal', name: 'Cantarito Mezcal 1 L', category: 'Bebidas', price: 91, image: '/images/menu-rappi/menu-01.png' },
	{ id: 'natural', name: 'Natural', category: 'Otros', price: 26, image: '/images/menu-rappi/menu-02.png' },
	{ id: 'kilo-birria', name: 'Kilo de Birria', category: 'Birria y barbacoa', price: 1105, image: '/images/menu-rappi/menu-03.png' },
	{ id: 'medio-kilo-birria', name: 'Medio Kilo de Birria', category: 'Birria y barbacoa', price: 553, image: '/images/menu-rappi/menu-04.png' },
	{ id: 'chilaquiles-naturales', name: 'Chilaquiles Naturales', category: 'Antojitos', price: 117, image: '/images/menu-rappi/menu-05.png' },
	{ id: 'taco-chico', name: 'Taco Chico', category: 'Antojitos', price: 39, image: '/images/menu-rappi/menu-06.png' },
	{ id: 'taco-grande', name: 'Taco Grande', category: 'Antojitos', price: 72, image: '/images/menu-rappi/menu-07.png' },
	{ id: 'quesadilla-carne', name: 'Quesadilla Grande Con Carne', category: 'Antojitos', price: 78, image: '/images/menu-rappi/menu-08.png' },
	{ id: 'quesadilla-sola', name: 'Quesadilla Sola Grande', category: 'Antojitos', price: 39, image: '/images/menu-rappi/menu-09.png' },
	{ id: 'volcan-birria', name: 'Volcán de Birria', category: 'Antojitos', price: 52, image: '/images/menu-rappi/menu-10.png' },
	{ id: 'plato-chico', name: 'Plato Chico 120 Gr.', category: 'Birria y barbacoa', price: 169, image: '/images/menu-rappi/menu-11.png' },
	{ id: 'plato-grande', name: 'Plato Grande 210 Gr.', category: 'Birria y barbacoa', price: 221, image: '/images/menu-rappi/menu-12.png' },
	{ id: 'costilla-borrego', name: 'Costilla De Borrego Cocinado Al Pozo', category: 'Birria y barbacoa', price: 101, image: '/images/menu-rappi/menu-13.png' },
	{ id: 'concha-nata', name: 'Concha con Nata', category: 'Acompañamientos', price: 78, image: '/images/menu-rappi/menu-14.png' },
	{ id: 'frijolitos', name: 'Orden de Frijolitos', category: 'Acompañamientos', price: 111, image: '/images/menu-rappi/menu-15.png' },
	{ id: 'media-frijolitos', name: 'Media Orden de Frijolitos', category: 'Acompañamientos', price: 59, image: '/images/menu-rappi/menu-16.png' },
	{ id: 'cafe-olla', name: 'Café de Olla 350 Ml', category: 'Bebidas', price: 49, image: '/images/menu-rappi/menu-17.png' },
	{ id: 'chocolate', name: 'Chocolate 355 Ml', category: 'Bebidas', price: 65, image: '/images/menu-rappi/menu-18.png' },
];

const formatPrice = (price: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(price);
type Props = { whatsappNumber?: string };

type Spark = { x: number; y: number; angle: number; speed: number; life: number; color: string };

function ClickSpark({ children }: { children: ReactNode }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const frameRef = useRef<number | null>(null);
	const sparksRef = useRef<Spark[]>([]);

	function drawSparks() {
		const canvas = canvasRef.current;
		const context = canvas?.getContext('2d');
		if (!canvas || !context) return;
		const bounds = canvas.getBoundingClientRect();
		const ratio = window.devicePixelRatio || 1;
		if (canvas.width !== Math.round(bounds.width * ratio) || canvas.height !== Math.round(bounds.height * ratio)) {
			canvas.width = Math.round(bounds.width * ratio);
			canvas.height = Math.round(bounds.height * ratio);
			context.setTransform(ratio, 0, 0, ratio, 0, 0);
		}
		context.clearRect(0, 0, bounds.width, bounds.height);
		sparksRef.current = sparksRef.current.filter((spark) => spark.life > 0);
		for (const spark of sparksRef.current) {
			const distance = (1 - spark.life) * spark.speed;
			const x = spark.x + Math.cos(spark.angle) * distance;
			const y = spark.y + Math.sin(spark.angle) * distance + distance * 0.11;
			context.globalAlpha = spark.life;
			context.strokeStyle = spark.color;
			context.lineWidth = 2;
			context.lineCap = 'round';
			context.beginPath();
			context.moveTo(x, y);
			context.lineTo(x - Math.cos(spark.angle) * 5, y - Math.sin(spark.angle) * 5);
			context.stroke();
			spark.life -= 0.045;
		}
		context.globalAlpha = 1;
		if (sparksRef.current.length) frameRef.current = window.requestAnimationFrame(drawSparks);
		else frameRef.current = null;
	}

	function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
		if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (!(event.target instanceof Element) || !event.target.closest('button, a')) return;
		const bounds = canvasRef.current?.getBoundingClientRect();
		if (!bounds) return;
		const colors = ['#a9432d', '#e6c76c', '#68765d'];
		const x = event.clientX - bounds.left;
		const y = event.clientY - bounds.top;
		for (let i = 0; i < 9; i += 1) {
			sparksRef.current.push({ x, y, angle: (Math.PI * 2 * i) / 9 + Math.random() * 0.18, speed: 28 + Math.random() * 20, life: 1, color: colors[i % colors.length] });
		}
		if (frameRef.current === null) frameRef.current = window.requestAnimationFrame(drawSparks);
	}

	return <div className="click-spark-root" onPointerDown={handlePointerDown}>{children}<canvas className="click-spark-canvas" ref={canvasRef} aria-hidden="true" /></div>;
}

export default function FullMenuExperience({ whatsappNumber = '' }: Props) {
	const [cart, setCart] = useState<Record<string, number>>({});
	const [category, setCategory] = useState('Todos');
	const [notice, setNotice] = useState('');
	const [fallbackDraft, setFallbackDraft] = useState('');
	const [customerName, setCustomerName] = useState('');
	const [lastAdded, setLastAdded] = useState('');
	const [feedbackKey, setFeedbackKey] = useState(0);
	const [receiptPrinted, setReceiptPrinted] = useState(false);
	const receiptDialogRef = useRef<HTMLDialogElement>(null);
	const categories = ['Todos', ...new Set(items.map((item) => item.category))];
	const visibleItems = category === 'Todos' ? items : items.filter((item) => item.category === category);
	const cartItems = useMemo(() => items.filter((item) => (cart[item.id] ?? 0) > 0), [cart]);
	const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
	const total = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);
	const receiptLines = useMemo<ReceiptLine[]>(() => [
		{ type: 'title', text: 'CASA DEL BORREGO' },
		{ type: 'text', text: 'PEDIDO PARA RECOGER', align: 'center', muted: true },
		{ type: 'divider' },
		...cartItems.map((item) => ({ type: 'row' as const, label: `${cart[item.id]} × ${item.name}`, value: formatPrice(item.price * cart[item.id]) })),
		{ type: 'divider' },
		{ type: 'row', label: 'TOTAL', value: formatPrice(total), bold: true },
		{ type: 'space' },
		{ type: 'text', text: whatsappNumber ? 'CONFIRMA EN WHATSAPP' : 'REVISA TU PEDIDO', align: 'center', muted: true },
	], [cart, cartItems, total, whatsappNumber]);

	function changeQuantity(id: string, next: number) {
		setReceiptPrinted(false);
		setCart((current) => {
			const updated = { ...current };
			if (next <= 0) delete updated[id];
			else updated[id] = next;
			return updated;
		});
		setNotice('');
		setFallbackDraft('');
	}

	function addItem(item: MenuItem) {
		changeQuantity(item.id, (cart[item.id] ?? 0) + 1);
		setLastAdded(item.id);
		setFeedbackKey((key) => key + 1);
		setNotice(`${item.name} añadido al pedido.`);
	}

	function orderMessage() {
		return [
			'Hola, Casa del Borrego. Quisiera hacer este pedido para recoger en el local:',
			`Nombre: ${customerName.trim()}`,
			...cartItems.map((item) => `• ${cart[item.id]} × ${item.name} — ${formatPrice(item.price)} c/u`),
			`Total: ${formatPrice(total)}`,
		].join('\n');
	}

	function reviewOrder() {
		if (count === 0) return;
		setFallbackDraft('');
		receiptDialogRef.current?.showModal();
	}

	async function confirmOrder() {
		if (count === 0 || !customerName.trim()) return;
		const message = orderMessage();
		const phone = whatsappNumber.replace(/\D/g, '');
		if (phone) {
			window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
			setNotice('Revisa tu pedido en WhatsApp antes de enviarlo.');
			receiptDialogRef.current?.close();
			return;
		}
		try {
			await navigator.clipboard.writeText(message);
			setNotice('Pedido copiado. Pégalo en WhatsApp para enviarlo.');
		} catch {
			setFallbackDraft(message);
			setNotice('No se pudo copiar. Selecciona el pedido para copiarlo.');
		}
		receiptDialogRef.current?.close();
	}

	return (
		<ClickSpark>
			<div className="menu-experience">
				<div className="menu-controls">
					<span className="menu-proof-label">Menú de Casa del Borrego</span>
					<a className="menu-count" href="#pedido" aria-label={`Ver pedido, ${count} artículos`}>
						{visibleItems.length} platillos <span aria-hidden="true">·</span> <ShoppingCart size={15} weight="bold" aria-hidden="true" /> {count}
					</a>
				</div>
				<div className="category-list" role="group" aria-label="Filtrar platillos por categoría">
					{categories.map((item) => <button className={`category-chip${category === item ? ' is-active' : ''}`} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} key={item}>{item}</button>)}
				</div>
				<div className="menu-layout">
					<div className="menu-cards">
						{visibleItems.map((item) => (
							<article className="dish-card" key={item.id}>
								<button className="dish-image dish-image-button" type="button" aria-label={`Agregar ${item.name} al pedido`} onClick={() => addItem(item)}>
									<img src={item.image} width="800" height="800" alt="" loading="lazy" />
									<span key={lastAdded === item.id ? feedbackKey : 'idle'} className={`dish-image-add${lastAdded === item.id ? ' is-added' : ''}`} aria-hidden="true">
										{lastAdded === item.id ? <Check size={17} weight="bold" /> : <Plus size={17} weight="bold" />}
										<span>{lastAdded === item.id ? 'Añadido' : 'Agregar'}</span>
									</span>
								</button>
								<div className="dish-content">
									<div className="dish-label-row"><span>{item.category}</span><span className="ask-price">{formatPrice(item.price)}</span></div>
									<h3>{item.name}</h3>
								</div>
							</article>
						))}
					</div>
					<aside id="pedido" className={`cart-panel${count > 0 ? ' has-items' : ''}`} aria-labelledby="cart-title">
						<div className="cart-heading">
							<span className="cart-icon"><ShoppingCart size={19} weight="bold" /></span>
							<div><p className="cart-kicker">Tu selección</p><h3 id="cart-title">Tu pedido</h3></div>
							<span className="cart-badge" aria-label={`${count} artículos en el pedido`} aria-live="polite">{count}</span>
						</div>
						{count === 0 ? (
							<div className="cart-empty"><span className="ram-mark" aria-hidden="true"></span><p>Elige tus favoritos y aparecerán aquí.</p></div>
						) : (
							<ul className="cart-list">
								{cartItems.map((item) => (
									<li key={item.id}>
										<img className="cart-item-image" src={item.image} width="96" height="96" alt="" loading="lazy" />
										<div className="cart-item-main">
											<strong>{item.name}</strong><span>{formatPrice(item.price)} c/u</span>
											<div className="quantity-control" aria-label={`Cantidad de ${item.name}`}>
												<button type="button" aria-label={`Quitar uno de ${item.name}`} onClick={() => changeQuantity(item.id, cart[item.id] - 1)}><Minus size={13} weight="bold" /></button>
												<span aria-live="polite">{cart[item.id]}</span>
												<button type="button" aria-label={`Agregar uno de ${item.name}`} onClick={() => changeQuantity(item.id, cart[item.id] + 1)}><Plus size={13} weight="bold" /></button>
												<button className="remove-item" type="button" aria-label={`Eliminar ${item.name}`} onClick={() => changeQuantity(item.id, 0)}><Trash size={15} /></button>
											</div>
										</div>
									</li>
								))}
							</ul>
						)}
						<div className="cart-bottom">
							{count > 0 && <p className="cart-total"><span>Total del pedido</span><strong>{formatPrice(total)}</strong></p>}
							<button className="order-button" type="button" onClick={reviewOrder} disabled={count === 0}>
								<ShoppingCart size={18} weight="bold" />
								Revisar pedido
							</button>
							<p className="pickup-note">Solo para recoger en el local. No hay servicio a domicilio.</p>
							{fallbackDraft && <textarea className="order-fallback" aria-label="Pedido para copiar" readOnly rows={5} value={fallbackDraft} onFocus={(event) => event.currentTarget.select()} />}
							<p className="cart-status" role="status" aria-live="polite">{notice || 'Agrega platillos para comenzar.'}</p>
						</div>
					</aside>
				</div>
				{count > 0 && <a className="mobile-cart-jump" href="#pedido"><ShoppingCart size={19} weight="bold" /><span>Ver pedido · {count}</span><strong>{formatPrice(total)}</strong><ArrowUpRight size={17} weight="bold" /></a>}
			</div>
			<dialog className="order-review-dialog" ref={receiptDialogRef} aria-labelledby="order-review-title" aria-describedby="order-review-description">
				<div className="order-review-content">
					<button className="order-review-close" type="button" aria-label="Cerrar revisión del pedido" onClick={() => receiptDialogRef.current?.close()}>
						<X size={19} weight="bold" aria-hidden="true" />
					</button>
					<div className="order-review-heading">
						<p className="eyebrow">Antes de enviar</p>
						<h2 id="order-review-title">Revisa tu pedido</h2>
						<p id="order-review-description">El ticket resume tu selección. Al confirmar, abriremos WhatsApp con el mensaje listo para revisar y enviar.</p>
					</div>
					<div className="order-review-printer">
						<ReceiptPrinter key={JSON.stringify(receiptLines)} lines={receiptLines} autoplay={false} intro={false} tearable={false} width={260} speed={1.8} theme="light" paperColor="#fffdf8" inkColor="#29231e" printerColor="#29231e" onPrinted={() => setReceiptPrinted(true)} />
					</div>
					<label className="order-customer-field">
						<span>Tu nombre</span>
						<input
							name="customer-name"
							autoComplete="name"
							maxLength={80}
							placeholder="¿A nombre de quién?"
							required
							value={customerName}
							onChange={(event) => setCustomerName(event.target.value)}
						/>
					</label>
					<div className="order-review-actions">
						<form method="dialog"><button className="review-secondary-button" type="submit">Seguir editando</button></form>
						<button className="order-button review-confirm-button" type="button" onClick={confirmOrder} disabled={!receiptPrinted || !customerName.trim()}>
							{receiptPrinted && whatsappNumber ? <WhatsappLogo size={19} weight="fill" /> : <ShoppingCart size={18} weight="bold" />}
							{!receiptPrinted ? 'Imprimiendo ticket…' : customerName.trim() ? 'Confirmar pedido' : 'Escribe tu nombre'}
						</button>
					</div>
				</div>
			</dialog>
		</ClickSpark>
	);
}
