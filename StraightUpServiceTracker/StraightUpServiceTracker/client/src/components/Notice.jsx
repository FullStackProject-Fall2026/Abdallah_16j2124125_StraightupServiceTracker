import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearNotice } from '../features/UserSlice';

// Short success message that stays visible while the page changes
const Notice = () => {
    const notice = useSelector((state) => state.user.notice);
    const dispatch = useDispatch();

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => dispatch(clearNotice()), 4000);
        return () => clearTimeout(timer);
    }, [notice, dispatch]);

    return (
        <div className='notice-area' role="status">
            {notice && <div className='notice'>{notice}</div>}
        </div>
    );
};

export default Notice;
