-- Los pedidos salen por WhatsApp y no se guardan (ADR-0019). Las tablas estaban vacías: nunca se
-- recibieron pedidos reales.

drop table tienda.order_lines;
drop table tienda.orders;
drop sequence tienda.order_number_seq;
